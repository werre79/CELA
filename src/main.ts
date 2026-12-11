import { LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeUk from '@angular/common/locales/uk';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';

registerLocaleData(localeUk);

bootstrapApplication(AppComponent, {
  providers: [
    // Angular 21+ за замовчуванням zoneless: зберігаємо зміни через zone.js, як було
    provideZoneChangeDetection(),
    { provide: LOCALE_ID, useValue: 'uk' },
    provideRouter(routes, withInMemoryScrolling({
      scrollPositionRestoration: 'top',
      anchorScrolling: 'enabled',
    }))
  ]
}).catch((err) => console.error(err));