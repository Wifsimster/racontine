import { signOut } from "./auth-client";
import {
  memoriserAVerifier,
  memoriserEnfant,
  memoriserMode,
  oublierFil,
} from "./journal-view";
import { forgetPushOnDevice } from "./push";

export const LOGOUT_FAILED =
  "La déconnexion n’a pas abouti : vérifiez votre réseau, puis réessayez.";

export async function logout(): Promise<void> {
  const res = await signOut().catch(() => null);
  if (!res || res.error) throw new Error(LOGOUT_FAILED);
  await forgetDevice();
}

export async function forgetDevice(): Promise<void> {
  memoriserEnfant(null);
  memoriserAVerifier(false);
  memoriserMode("lire");
  oublierFil();
  await forgetPushOnDevice().catch(() => {});
  window.location.href = "/login";
}
