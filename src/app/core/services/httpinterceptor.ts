import { Injectable } from '@angular/core';
import { tap } from 'rxjs/operators';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginRedirectService } from './loginredirect.service';
import { AppConfigService } from 'src/app/app-config.service';
import { UserProfileService } from 'src/app/core/services/user-profile.service';
import jwt_decode from 'jwt-decode';
import { CookieService } from 'ngx-cookie-service';
import * as appConstants from 'src/app/app.constants';
import { environment } from 'src/environments/environment';
import { AndroidKeycloakService } from './android-keycloak';
import { CapacitorCookies } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptor implements HttpInterceptor {
  errorMessages: any;
  decoded: any;

  showHomePage = async (isAndroidAppMode: boolean) => {
    console.log('AuthInterceptor: AUTH DISABLED - doing nothing');
  }

  addCookieForAndroid = async () => {
    const accessToken = localStorage.getItem(appConstants.ACCESS_TOKEN);
    if (accessToken) {
      await CapacitorCookies.setCookie({
        url: encodeURI(environment.SERVICES_BASE_URL),
        key: appConstants.AUTHORIZATION,
        value: accessToken ? accessToken : '',
      });
    }
  }
  constructor(
    private redirectService: LoginRedirectService,
    private appConfigService: AppConfigService,
    private cookieService: CookieService,
    private userProfileService: UserProfileService,
    private androidKeycloakService: AndroidKeycloakService
  ) { }
  // function which will be called for all http calls
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const isAndroidAppMode = environment.isAndroidAppMode == 'yes' ? true : false;
    let isLocalUrl = false;
    if (this.appConfigService.getConfig() && !isAndroidAppMode) {
      const sbiUrl = this.appConfigService.getConfig()['SBI_BASE_URL'];
      const sdkUrl = localStorage.getItem(appConstants.SDK_PROJECT_URL);
      if (request.url.includes(sbiUrl)) {
        isLocalUrl = true;
      }
      if (sdkUrl && request.url.includes(sdkUrl)) {
        isLocalUrl = true;
      }
    }
    if (!isLocalUrl) {
      if (!isAndroidAppMode) {
        //for web application
        request = request.clone({ withCredentials: true });
        request = request.clone({
          setHeaders: { 'X-XSRF-TOKEN': this.cookieService.get('XSRF-TOKEN') },
        });
      } else {
        this.addCookieForAndroid().catch((error) => {
          console.log(error);
        });
        request = request.clone({ withCredentials: true });
        let accessToken = localStorage.getItem(appConstants.ACCESS_TOKEN);
        request = request.clone({
          setHeaders: { 'accessToken': accessToken ? accessToken : "" },
        });
      }
    }
    if (request.url.includes('i18n')) {
      isLocalUrl = true;
    }
    return next.handle(request).pipe(
      tap(
        (event) => {
          if (event instanceof HttpResponse) {
            if (event.url && event.url.split('/').includes('validateToken')) {
              if (event.body.response) {
                this.decoded = jwt_decode(event.body.response.token);
                this.userProfileService.setDisplayUserName(
                  this.decoded['name']
                );
                this.userProfileService.setUsername(event.body.response.userId);
                this.userProfileService.setRoles(event.body.response.role);
                let langCode = this.decoded['locale'];
                if (!langCode) {
                  langCode = 'eng';
                }
                const fileUrl = `./assets/i18n/${langCode}.json`;
                fetch(fileUrl, { method: 'HEAD' })
                  .then(response => {
                    if (response.ok) {
                      this.userProfileService.setUserPreferredLanguage(langCode);
                    } else {
                      this.userProfileService.setUserPreferredLanguage('eng');
                    }
                  })
                  .catch(error => {
                    console.log(error);
                  });
                const rtlLanguages = this.appConfigService.getConfig()['rtlLanguages']
                  ? this.appConfigService.getConfig()['rtlLanguages'].split(',')
                  : [];
                let isRtl = false;
                if (rtlLanguages.includes(langCode)) {
                  isRtl = true;
                }
                if (isRtl) {
                  this.userProfileService.setTextDirection('rtl');
                } else {
                  this.userProfileService.setTextDirection('ltr');
                }
              }
              if (event.body.errors && event.body.errors.length > 0) {
                // this.showHomePage(isAndroidAppMode);
              }
            }
          }
        },
        (err) => {
          if (err instanceof HttpErrorResponse) {
            if (err.status === 401 || err.status === 403) {
              if (
                err.url &&
                !err.url.includes('i18n') &&
                !err.url.includes('configs')
              ) {
                this.showHomePage(isAndroidAppMode);
              }
            }
          }
        }
      )
    );
  }
}