import { Injectable } from '@angular/core';
import { 
  HttpInterceptor, 
  HttpRequest, 
  HttpHandler, 
  HttpEvent 
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { TokenService } from '../services/token';
import { APP_CONSTANTS } from '../../constants/app-constants';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private tokenService: TokenService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get token from storage
    const token = this.tokenService.getToken();

    // Clone request and add authorization header if token exists
    if (token && !this.tokenService.isTokenExpired(token)) {
      request = request.clone({
        setHeaders: {
          Authorization: `${APP_CONSTANTS.TOKEN.PREFIX}${token}`
        }
      });
    }

    return next.handle(request);
  }
}
