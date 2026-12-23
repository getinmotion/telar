/**
 * BackofficeQrPage — /backoffice/qr
 * Rutas cortas de QR (telar.co/q/:code): destinos editables con redirección 302
 * y métricas de escaneo (sin IP). Creado para los kits Addi (cp26, vj26 y rutas antiguas).
 * No se ofrece borrar: un código impreso nunca debe quedar sin destino; se desactiva.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Copy, Download, ExternalLink, Loader2, Plus, QrCode, RefreshCw, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { MARKETPLACE_BASE_URL } from '@/config/urls';
import {
  createQrLink,
  getQrLinks,
  getQrStats,
  updateQrLink,
  type QrLink,
} from '@/services/qrLinks.actions';

const QR_LINKS_KEY = ['backoffice', 'qr-links'];
const QR_STATS_KEY = ['backoffice', 'qr-stats'];
const BOGOTA_OFFSET = '-05:00';

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Celular',
  tablet: 'Tablet',
  desktop: 'Computador',
  bot: 'Bot / vista previa',
  desconocido: 'Desconocido',
};

const OS_LABELS: Record<string, string> = {
  ios: 'iOS',
  android: 'Android',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  chromeos: 'ChromeOS',
  otro: 'Otro',
  desconocido: 'Desconocido',
};

const EVENT_LABELS: Record<string, string> = {
  workshop_click: 'Conoce el taller',
  product_click: 'Ver la pieza en Telar',
  catalog_click: 'Explora el catálogo',
  partnership_click: 'Cómo apoyar a los talleres',
  contact_click: 'Conversemos (correo)',
};

const isDirectPage = (link: QrLink) =>
  link.destinationUrl.replace(/\/+$/, '').endsWith(`/q/${link.code}`);

const toInputDate = (date: Date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
};

const addDays = (isoDate: string, days: number) => {
  const d = new Date(`${isoDate}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toInputDate(d);
};

const shortUrl = (code: string) => `${MARKETPLACE_BASE_URL.replace(/\/+$/, '')}/q/${code}`;

const formatDay = (day: string) => {
  const [, month, date] = day.split('-');
  return `${Number(date)}/${Number(month)}`;
};

const csvEscape = (value: string | number | boolean | null | undefined) => {
  const text = String(value ?? '');
  return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const downloadCsv = (links: QrLink[]) => {
  const header = ['codigo', 'url_corta', 'destino', 'estado', 'etiqueta', 'escaneos'];
  const rows = links.map((link) => [
    link.code,
    shortUrl(link.code),
    link.destinationUrl,
    link.isActive ? 'activo' : 'inactivo',
    link.label ?? '',
    link.scanCount ?? 0,
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([String.fromCharCode(0xfeff), csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `qr-links-${toInputDate(new Date())}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
};

const isValidUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

interface KpiProps {
  label: string;
  value: string | number;
  hint?: string;
}

const Kpi: React.FC<KpiProps> = ({ label, value, hint }) => (
  <Card>
    <CardContent className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </CardContent>
  </Card>
);

interface QrLinkRowProps {
  link: QrLink;
  saving: boolean;
  onSave: (id: string, payload: { destinationUrl?: string; isActive?: boolean }) => void;
}

const QrLinkRow: React.FC<QrLinkRowProps> = ({ link, saving, onSave }) => {
  const [destination, setDestination] = useState(link.destinationUrl);

  useEffect(() => {
    setDestination(link.destinationUrl);
  }, [link.destinationUrl]);

  const dirty = destination.trim() !== link.destinationUrl;
  const valid = isValidUrl(destination.trim());

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl(link.code));
      toast.success('URL corta copiada');
    } catch {
      toast.error('No se pudo copiar la URL');
    }
  };

  return (
    <TableRow>
      <TableCell className="align-top">
        <div className="font-mono text-sm font-semibold text-foreground">{link.code}</div>
        {link.label && <div className="mt-1 text-xs text-muted-foreground">{link.label}</div>}
        {isDirectPage(link) && (
          <Badge variant="secondary" className="mt-1">Página directa</Badge>
        )}
      </TableCell>
      <TableCell className="align-top">
        <div className="flex items-center gap-1">
          <span className="font-mono text-xs text-muted-foreground">{shortUrl(link.code)}</span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copy} aria-label="Copiar URL corta">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" asChild aria-label="Probar URL corta">
            <a href={shortUrl(link.code)} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </TableCell>
      <TableCell className="min-w-[320px] align-top">
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <Input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              aria-label={`Destino de ${link.code}`}
              className="h-9 text-xs"
              disabled={isDirectPage(link)}
            />
            {isDirectPage(link) && (
              <p className="mt-1 text-xs text-muted-foreground">
                Se sirve en su propia URL corta (sin redirección); el destino no se edita aquí.
              </p>
            )}
            {dirty && !valid && (
              <p className="mt-1 text-xs text-destructive">Ingresa una URL válida con https://</p>
            )}
          </div>
          <Button
            size="sm"
            disabled={!dirty || !valid || saving}
            onClick={() => onSave(link.id, { destinationUrl: destination.trim() })}
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          </Button>
        </div>
      </TableCell>
      <TableCell className="align-top">
        <div className="flex items-center gap-2 pt-1.5">
          <Switch
            checked={link.isActive}
            disabled={saving}
            onCheckedChange={(checked) => onSave(link.id, { isActive: checked })}
            aria-label={`Activar ${link.code}`}
          />
          <Badge variant={link.isActive ? 'success' : 'outline'}>
            {link.isActive ? 'Activo' : 'Inactivo'}
          </Badge>
        </div>
      </TableCell>
      <TableCell className="pt-5 text-right align-top font-semibold tabular-nums">
        {link.scanCount ?? 0}
      </TableCell>
    </TableRow>
  );
};

const BackofficeQrPage: React.FC = () => {
  const queryClient = useQueryClient();
  const today = toInputDate(new Date());
  const [from, setFrom] = useState(addDays(today, -29));
  const [to, setTo] = useState(today);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [newCode, setNewCode] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newLabel, setNewLabel] = useState('');

  const linksQuery = useQuery({ queryKey: QR_LINKS_KEY, queryFn: getQrLinks });

  const statsParams = useMemo(
    () => ({
      from: from ? `${from}T00:00:00${BOGOTA_OFFSET}` : undefined,
      to: to ? `${addDays(to, 1)}T00:00:00${BOGOTA_OFFSET}` : undefined,
    }),
    [from, to],
  );

  const statsQuery = useQuery({
    queryKey: [...QR_STATS_KEY, statsParams],
    queryFn: () => getQrStats(statsParams),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { destinationUrl?: string; isActive?: boolean } }) =>
      updateQrLink(id, payload),
    onMutate: ({ id }) => setSavingId(id),
    onSettled: () => {
      setSavingId(null);
      queryClient.invalidateQueries({ queryKey: QR_LINKS_KEY });
    },
  });

  const createMutation = useMutation({
    mutationFn: createQrLink,
    onSuccess: () => {
      setNewCode('');
      setNewDestination('');
      setNewLabel('');
      queryClient.invalidateQueries({ queryKey: QR_LINKS_KEY });
    },
  });

  const links = linksQuery.data ?? [];
  const stats = statsQuery.data;
  const todayCount = stats?.byDay.find((row) => row.day === today)?.count ?? 0;
  const activeCount = links.filter((link) => link.isActive).length;
  const canCreate =
    /^[A-Za-z0-9_-]+$/.test(newCode.trim()) && isValidUrl(newDestination.trim()) && !createMutation.isPending;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: QR_LINKS_KEY });
    queryClient.invalidateQueries({ queryKey: QR_STATS_KEY });
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <QrCode className="h-6 w-6" /> QR y rutas cortas
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Cada código responde en <span className="font-mono">telar.co/q/&lt;código&gt;</span> con una
            redirección 302. Cambiar el destino no requiere reimprimir el QR. Los escaneos se registran
            sin guardar la IP.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={refresh}>
            <RefreshCw className="mr-2 h-4 w-4" /> Actualizar
          </Button>
          <Button variant="outline" onClick={() => downloadCsv(links)} disabled={links.length === 0}>
            <Download className="mr-2 h-4 w-4" /> Exportar CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Kpi label="Escaneos en el rango" value={stats?.total ?? '—'} hint={`${from} → ${to}`} />
        <Kpi label="Escaneos hoy" value={stats ? todayCount : '—'} hint="Hora de Colombia" />
        <Kpi label="Códigos activos" value={`${activeCount} / ${links.length}`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Destinos</CardTitle>
          <CardDescription>
            Edita la URL de destino o desactiva un código. Un código inactivo redirige a la página de inicio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {linksQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Cargando códigos…
            </div>
          ) : linksQuery.isError ? (
            <p className="py-8 text-sm text-destructive">No se pudieron cargar los códigos.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>URL corta</TableHead>
                  <TableHead>Destino</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Escaneos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <QrLinkRow
                    key={link.id}
                    link={link}
                    saving={savingId === link.id}
                    onSave={(id, payload) => updateMutation.mutate({ id, payload })}
                  />
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-6 rounded-xl border border-border p-4">
            <p className="mb-3 text-sm font-semibold text-foreground">Nuevo código</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[140px_1fr_1fr_auto]">
              <div>
                <Label htmlFor="qr-new-code" className="text-xs">Código</Label>
                <Input
                  id="qr-new-code"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="cp27"
                  className="h-9 font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="qr-new-destination" className="text-xs">Destino</Label>
                <Input
                  id="qr-new-destination"
                  value={newDestination}
                  onChange={(e) => setNewDestination(e.target.value)}
                  placeholder="https://telar.co/…"
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <Label htmlFor="qr-new-label" className="text-xs">Etiqueta (opcional)</Label>
                <Input
                  id="qr-new-label"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Campaña o kit"
                  className="h-9 text-xs"
                />
              </div>
              <div className="flex items-end">
                <Button
                  disabled={!canCreate}
                  onClick={() =>
                    createMutation.mutate({
                      code: newCode.trim(),
                      destinationUrl: newDestination.trim(),
                      label: newLabel.trim() || undefined,
                    })
                  }
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Crear
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-end justify-between gap-4 space-y-0">
          <div>
            <CardTitle>Escaneos</CardTitle>
            <CardDescription>
              Una visita no equivale necesariamente a una persona ni a una caja.
            </CardDescription>
          </div>
          <div className="flex items-end gap-2">
            <div>
              <Label htmlFor="qr-from" className="text-xs">Desde</Label>
              <Input id="qr-from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="h-9" />
            </div>
            <div>
              <Label htmlFor="qr-to" className="text-xs">Hasta</Label>
              <Input id="qr-to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="h-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {statsQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Cargando métricas…
            </div>
          ) : statsQuery.isError || !stats ? (
            <p className="py-8 text-sm text-destructive">No se pudieron cargar las métricas.</p>
          ) : stats.total === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">Aún no hay escaneos en este rango.</p>
          ) : (
            <>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.byDay} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                    <XAxis dataKey="day" tickFormatter={formatDay} tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip
                      labelFormatter={(day: string) => day}
                      formatter={(value: number) => [value, 'Escaneos']}
                    />
                    <Bar dataKey="count" name="Escaneos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {stats.byEvent.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Clics en páginas de QR</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Código</TableHead>
                        <TableHead>Acción</TableHead>
                        <TableHead className="text-right">Clics</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.byEvent.map((row) => (
                        <TableRow key={`${row.code}-${row.eventType}`}>
                          <TableCell className="font-mono text-xs">{row.code}</TableCell>
                          <TableCell className="text-xs">{EVENT_LABELS[row.eventType] ?? row.eventType}</TableCell>
                          <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Por código</p>
                  <Table>
                    <TableBody>
                      {stats.byCode.map((row) => (
                        <TableRow key={row.code}>
                          <TableCell className="font-mono text-xs">{row.code}</TableCell>
                          <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Por dispositivo</p>
                  <Table>
                    <TableBody>
                      {stats.byDevice.map((row) => (
                        <TableRow key={`${row.deviceType}-${row.os}`}>
                          <TableCell className="text-xs">
                            {DEVICE_LABELS[row.deviceType] ?? row.deviceType} · {OS_LABELS[row.os] ?? row.os}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Por ciudad aproximada</p>
                  <Table>
                    <TableBody>
                      {stats.byCity.map((row) => (
                        <TableRow key={`${row.city}-${row.region}-${row.country}`}>
                          <TableCell className="text-xs">
                            {[row.city, row.region, row.country].filter(Boolean).join(', ')}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BackofficeQrPage;
