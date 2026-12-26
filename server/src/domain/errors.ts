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
