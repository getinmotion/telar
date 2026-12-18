import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import * as Joi from 'joi';
import { AuthModule } from './resources/auth/auth.module';
import { UsersModule } from './resources/users/users.module';
import { MailModule } from './resources/mail/mail.module';
import { UserProfilesModule } from './resources/user-profiles/user-profiles.module';
import { UserProgressModule } from './resources/user-progress/user-progress.module';
import { EmailVerificationsModule } from './resources/email-verifications/email-verifications.module';
import { BrandThemesModule } from './resources/brand-themes/brand-themes.module';
import { ArtisanShopsModule } from './resources/artisan-shops/artisan-shops.module';
import { UserMasterContextModule } from './resources/user-master-context/user-master-context.module';
import { UserMaturityActionsModule } from './resources/user-maturity-actions/user-maturity-actions.module';
import { ProductsModule } from './resources/products/products.module';
import { ProductCategoriesModule } from './resources/product-categories/product-categories.module';
import { AgentTasksModule } from './resources/agent-tasks/agent-tasks.module';
import { UserMaturityScoresModule } from './resources/user-maturity-scores/user-maturity-scores.module';
import { MasterCoordinatorContextModule } from './resources/master-coordinator-context/master-coordinator-context.module';
import { AiModule } from './resources/ai/ai.module';
import { AgentModule } from './resources/agent/agent.module';
import { AnalyticsEventsModule } from './resources/analytics-events/analytics-events.module';
import { AgentDeliverablesModule } from './resources/agent-deliverables/agent-deliverables.module';
import { UserAchievementsModule } from './resources/user-achievements/user-achievements.module';
import { TaskStepsModule } from './resources/task-steps/task-steps.module';
import { WishlistModule } from './resources/wishlist/wishlist.module';
import { AddressesModule } from './resources/addresses/addresses.module';
import { CartModule } from './resources/cart/cart.module';
import { CartItemsModule } from './resources/cart-items/cart-items.module';
import { OrdersModule } from './resources/orders/orders.module';
import { OrderItemsModule } from './resources/order-items/order-items.module';
import { PendingGiftCardOrdersModule } from './resources/pending-gift-card-orders/pending-gift-card-orders.module';
import { GiftCardsModule } from './resources/gift-cards/gift-cards.module';
import { CheckoutsModule } from './resources/checkouts/checkouts.module';
import { UserRolesModule } from './resources/user-roles/user-roles.module';
import { ServientregaModule } from './resources/servientrega/servientrega.module';
import { CartShippingInfoModule } from './resources/cart-shipping-info/cart-shipping-info.module';
import { NotificationsModule } from './resources/notifications/notifications.module';
import { ProductModerationHistoryModule } from './resources/product-moderation-history/product-moderation-history.module';
import { CobreModule } from './resources/cobre/cobre.module';
import { ProductVariantsModule } from './resources/product-variants/product-variants.module';
import { InventoryMovementsModule } from './resources/inventory-movements/inventory-movements.module';
import { FileUploadModule } from './resources/file-upload/file-upload.module';
import { S3Module } from './common/services/s3/s3.module';
import { CmsModule } from './resources/cms/cms.module';
import { CmsSectionsModule } from './resources/cms-sections/cms-sections.module';
import { BlogPostsModule } from './resources/blog-posts/blog-posts.module';
import { CollectionsModule } from './resources/collections/collections.module';
import { CmsTerritoriesModule } from './resources/cms-territories/cms-territories.module';
import { PaymentsModule } from './resources/payments/payments.module';
import { StoresModule } from './resources/stores/stores.module';
import { ProductsNewModule } from './resources/products-new/products-new.module';
import { CraftsModule } from './resources/crafts/crafts.module';
import { MaterialsModule } from './resources/materials/materials.module';
import { TechniquesModule } from './resources/techniques/techniques.module';
import { BadgesModule } from './resources/badges/badges.module';
import { CuratorialCategoriesModule } from './resources/curatorial-categories/curatorial-categories.module';
import { CategoriesModule } from './resources/categories/categories.module';
import { CareTagsModule } from './resources/care-tags/care-tags.module';
import { PaymentProvidersModule } from './resources/payment-providers/payment-providers.module';
import { PaymentIntentsModule } from './resources/payment-intents/payment-intents.module';
import { ArtisanOriginModule } from './resources/artisan-origin/artisan-origin.module';
import { ArtisanIdentityModule } from './resources/artisan-identity/artisan-identity.module';
import { ArtisanMaterialsModule } from './resources/artisan-materials/artisan-materials.module';
import { ArtisanMaestrosModule } from './resources/artisan-maestros/artisan-maestros.module';
import { ArtisanTerritorialModule } from './resources/artisan-territorial/artisan-territorial.module';
import { InfoBuyerIdentityModule } from './resources/info-buyer-identity/info-buyer-identity.module';
import { IdTypeUserModule } from './resources/id-type-user/id-type-user.module';
import { CountriesModule } from './resources/countries/countries.module';
import { AgreementsModule } from './resources/agreements/agreements.module';
import { StorePoliciesConfigModule } from './resources/store-policies-config/store-policies-config.module';
import { ArtisanOnboardingModule } from './resources/artisan-onboarding/artisan-onboarding.module';
import { TaxonomyStylesModule } from './resources/taxonomy-styles/taxonomy-styles.module';
import { TaxonomyHerramientasModule } from './resources/taxonomy-herramientas/taxonomy-herramientas.module';
import { StoryLibraryModule } from './resources/story-library/story-library.module';
import { ArtisanProfileHistoryModule } from './resources/artisan-profile-history/artisan-profile-history.module';
import { AdminStatsModule } from './resources/admin-stats/admin-stats.module';
import { GestionModule } from './resources/gestion/gestion.module';
import { ShopModerationHistoryModule } from './resources/shop-moderation-history/shop-moderation-history.module';
import { ModerationQueueModule } from './resources/moderation-queue/moderation-queue.module';
import { TaxonomyAliasesModule } from './resources/taxonomy-aliases/taxonomy-aliases.module';
import { MarketplaceAssignmentsModule } from './resources/marketplace-assignments/marketplace-assignments.module';
import { FeaturedCollectionsModule } from './resources/featured-collections/featured-collections.module';
import { StoreHealthScoresModule } from './resources/store-health-scores/store-health-scores.module';
import { PayoutUserInfoModule } from './resources/payout-user-info/payout-user-info.module';
import { AchievementsCatalogModule } from './resources/achievements-catalog/achievements-catalog.module';
import { ArtisansKnowledgeModule } from './resources/artisans-knowledge/artisans-knowledge.module';
import { UsersIdAgreementModule } from './resources/users-id-agreement/users-id-agreement.module';
import { SuggestProductsDraftModule } from './resources/suggest-products-draft/suggest-products-draft.module';
import { ProductIdentityModule } from './resources/product-identity/product-identity.module';
import { UsersPassportModule } from './resources/users-passport/users-passport.module';
import { PassportUserModule } from './resources/passport-user/passport-user.module';
import { QrLinksModule } from './resources/qr-links/qr-links.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PASSWORD_SECRET: Joi.string().required(),
        SESSION_SECRET: Joi.string().required(),
        DATABASE_URL: Joi.string().optional(),
        DB_HOST: Joi.string().optional(),
        DB_PORT: Joi.number().optional(),
        DB_USERNAME: Joi.string().optional(),
        DB_PASSWORD: Joi.string().optional(),
        DB_DATABASE: Joi.string().optional(),
        OPENAI_API_KEY: Joi.string().required(),
        AWS_ACCESS_KEY_ID: Joi.string().optional(),
        AWS_SECRET_ACCESS_KEY: Joi.string().optional(),
      }),
      validationOptions: { abortEarly: false },
    }),
    // Aumentado temporalmente para permitir bulk registration (20 → 1000)
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 1000 }]),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: { colorize: true, singleLine: true },
              }
            : undefined,
        serializers: {
          req(req) {
            return {
              method: req.method,
              url: req.url,
              userId: req.headers['x-user-id'],
            };
          },
          res(res) {
            return { statusCode: res.statusCode };
          },
        },
      },
    }),
    // MongooseModule.forRootAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    //   useFactory: (config: ConfigService) => ({
    //     uri:
    //       config.get<string>('MONGO_URI') ||
    //       'mongodb://localhost:27017/telar_cms',
    //   }),
    // }),
    S3Module,
    AuthModule,
    UsersModule,
    MailModule,
    UserProfilesModule,
    UserProgressModule,
    EmailVerificationsModule,
    BrandThemesModule,
    ArtisanShopsModule,
    UserMasterContextModule,
    UserMaturityActionsModule,
    ProductsModule,
    ProductCategoriesModule,
    AgentTasksModule,
    UserMaturityScoresModule,
    MasterCoordinatorContextModule,
    AiModule,
    AgentModule,
    AnalyticsEventsModule,
    AgentDeliverablesModule,
    UserAchievementsModule,
    TaskStepsModule,
    WishlistModule,
    AddressesModule,
    CartModule,
    CartItemsModule,
    OrdersModule,
    OrderItemsModule,
    PendingGiftCardOrdersModule,
    GiftCardsModule,
    CheckoutsModule,
    UserRolesModule,
    ServientregaModule,
    CartShippingInfoModule,
    NotificationsModule,
    ProductModerationHistoryModule,
    CobreModule,
    ProductVariantsModule,
    InventoryMovementsModule,
    FileUploadModule,
    CmsModule,
    CmsSectionsModule,
    BlogPostsModule,
    CollectionsModule,
    CmsTerritoriesModule,
    PaymentsModule,
    StoresModule,
    ProductsNewModule,
    CraftsModule,
    MaterialsModule,
    TechniquesModule,
    BadgesModule,
    CuratorialCategoriesModule,
    CategoriesModule,
    CareTagsModule,
    PaymentProvidersModule,
    PaymentIntentsModule,
    ArtisanOriginModule,
    ArtisanIdentityModule,
    ArtisanMaterialsModule,
    ArtisanMaestrosModule,
    ArtisanTerritorialModule,
    InfoBuyerIdentityModule,
    IdTypeUserModule,
    CountriesModule,
    AgreementsModule,
    StorePoliciesConfigModule,
    ArtisanOnboardingModule,
    TaxonomyStylesModule,
    TaxonomyHerramientasModule,
    StoryLibraryModule,
    ArtisanProfileHistoryModule,
    AdminStatsModule,
    GestionModule,
    ShopModerationHistoryModule,
    ModerationQueueModule,
    TaxonomyAliasesModule,
    MarketplaceAssignmentsModule,
    FeaturedCollectionsModule,
    StoreHealthScoresModule,
    PayoutUserInfoModule,
    AchievementsCatalogModule,
    ArtisansKnowledgeModule,
    UsersIdAgreementModule,
    SuggestProductsDraftModule,
    ProductIdentityModule,
    UsersPassportModule,
    PassportUserModule,
    QrLinksModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
