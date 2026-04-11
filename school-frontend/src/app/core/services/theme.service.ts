import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themes: Record<string, any> = {
    rosa: {
      primaryColor: '#E91E63',
      primaryLight: '#FCE4EC',
      primaryDark: '#C2185B',
      primaryRgb: '233, 30, 99',
      secondaryColor: '#F48FB1',
      secondaryLight: '#FCE4EC',
      secondaryDark: '#EC407A',
      bgBody: '#FFF0F5'
    },
    azul: {
      primaryColor: '#1976D2',
      primaryLight: '#E3F2FD',
      primaryDark: '#1565C0',
      primaryRgb: '25, 118, 210',
      secondaryColor: '#64B5F6',
      secondaryLight: '#E3F2FD',
      secondaryDark: '#42A5F5',
      bgBody: '#E3F2FD'
    },
    verde: {
      primaryColor: '#388E3C',
      primaryLight: '#E8F5E9',
      primaryDark: '#2E7D32',
      primaryRgb: '56, 142, 60',
      secondaryColor: '#81C784',
      secondaryLight: '#E8F5E9',
      secondaryDark: '#66BB6A',
      bgBody: '#E8F5E9'
    },
    default: {
      primaryColor: '#ecbcbc',
      primaryLight: '#f9eaea',
      primaryDark: '#d4a5a5',
      primaryRgb: '236, 188, 188',
      secondaryColor: '#a8c8e5',
      secondaryLight: '#eef4f9',
      secondaryDark: '#88accb',
      bgBody: '#f8fafc'
    }
  };

  constructor() {
    this.initTheme();
  }

  initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'rosa';
    this.setTheme(savedTheme);
  }

  setTheme(name: string) {
    const theme = this.themes[name];
    if (!theme) return;

    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--primary-light', theme.primaryLight);
    root.style.setProperty('--primary-dark', theme.primaryDark);
    root.style.setProperty('--primary-rgb', theme.primaryRgb);

    root.style.setProperty('--secondary-color', theme.secondaryColor);
    root.style.setProperty('--secondary-light', theme.secondaryLight);
    root.style.setProperty('--secondary-dark', theme.secondaryDark);

    root.style.setProperty('--bg-body', theme.bgBody);
    
    localStorage.setItem('theme', name);
  }
}
