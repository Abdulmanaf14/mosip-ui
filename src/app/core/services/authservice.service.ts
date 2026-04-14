import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AppConfigService } from 'src/app/app-config.service';

@Injectable()
export class AuthService {
  constructor(
    private http: HttpClient,
    private appService: AppConfigService
  ) { }

  // AUTH BYPASSED: Always return true so the route guard lets everything through
  isAuthenticated(): Observable<boolean> {
    return of(true);
  }

  isLanguagesSet() {
    return true;
  }
}
