import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';


export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const storage = inject(StorageService);

 if (auth.isAuthenticated() || storage.getAccessToken()) {
    return true;
  }

  router.navigate(['/auth/login']);
  return false;
};