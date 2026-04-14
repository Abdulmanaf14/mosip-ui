import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UserProfileService {
  private Username = 'mpartner-default-abis';
  private roles = 'CTK_ADMIN,';
  private zone = '';
  private displayUserName = 'Default ABIS Partner';
  private userPreferredLanguage = 'eng';
  private textDirection = 'ltr';

  constructor() {}

  setUsername(username: string) {
    this.Username = username;
  }

  getUsername(): string {
    return this.Username;
  }

  setRoles(roles: string) {
    this.roles = roles;
  }

  getRoles(): string {
    const x = this.roles.split(',');
    x.splice(x.length - 1, 1);
    return x.join(',');
  }

  hasRole(role: string): boolean {
    const rolesArray = this.roles.split(',');
    return rolesArray.includes(role);
  }

  getRoleCodes(): string {
    return this.roles;
  }

  setZone(zone: string) {
    this.zone = zone;
  }

  getZone(): string {
    return this.zone;
  }

  setDisplayUserName(displayUserName: string) {
    this.displayUserName = displayUserName;
  }

  getDisplayUserName(): string {
    return this.displayUserName;
  }

  setUserPreferredLanguage(userPreferredLanguage: string) {
    this.userPreferredLanguage = userPreferredLanguage;
  }

  getUserPreferredLanguage(): string {
    if (this.userPreferredLanguage) {
      return this.userPreferredLanguage;
    } else {
      return 'eng';
    }
  }

  setTextDirection(textDirection: string) {
    this.textDirection = textDirection;
  }

  getTextDirection(): string {
    return this.textDirection;
  }
}
