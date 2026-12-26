export class CarnetReadError extends Error {}

export class DuplicateEntryError extends Error {}

export class InvalidEntryDateError extends Error {}

export class EntryNotReviewableError extends Error {}

export class UncertaintyGoneError extends Error {
  constructor() {
    super("incertitude introuvable");
  }
}

export class UncertaintySettledError extends Error {
  constructor() {
    super("incertitude déjà validée");
  }
}

export class ImageDecodeError extends Error {
  constructor(options?: ErrorOptions) {
    super("Image indécodable (format non supporté ou fichier corrompu).", options);
    this.name = "ImageDecodeError";
  }
}

export const STORAGE_FAILURE =
  "La photo n'a pas pu être enregistrée sur le serveur. Elle n'est pas en cause : réessayez plus tard.";
