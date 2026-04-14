import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from '../app-config.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.css']
})
export class LandingPageComponent implements OnInit {
  showLandingPage = false;
  subscriptions: Subscription[] = [];

  constructor(private router: Router, private http: HttpClient, private appConfigService: AppConfigService,) { }

  async ngOnInit() {
    this.appConfigService.loadAppConfig();
    this.router.navigateByUrl(`toolkit`);
  }

  async doLogin() {
    await this.router.navigateByUrl(`toolkit`);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  watchCtkVideo() {
    window.open('https://www.youtube.com/playlist?list=PLJH-POb_55z8YYS_qAk_QNBQeiQ2VrtZD', '_blank');
  }

  downloadCtkApk() {
    window.open('https://synergy.mosip.net/', '_blank')
  }
}
