import { Injectable, signal } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { FirebaseService } from './firebase.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<User | null>(null);

  constructor(private firebase: FirebaseService) {
    // Automatically tracks whether a user is logged in or out
    onAuthStateChanged(this.firebase.auth, (user) => {
      this.currentUser.set(user);
    });
  }

  register(email: string, password: string) {
    return createUserWithEmailAndPassword(this.firebase.auth, email, password);
  }

  login(email: string, password: string) {
    return signInWithEmailAndPassword(this.firebase.auth, email, password);
  }

  loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(this.firebase.auth, provider);
  }

  logout() {
    return signOut(this.firebase.auth);
  }

  isAdmin(): boolean {
    return this.currentUser()?.email === environment.adminEmail;
  }
}