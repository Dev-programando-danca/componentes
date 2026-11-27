import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({ standalone: true, template: '<p class="container py-5">Redirecionando ao seu painel...</p>' })
export class RedirectComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  ngOnInit(): void { void this.router.navigateByUrl(this.auth.initialRoute(), { replaceUrl: true }); }
}
