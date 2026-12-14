export class ErrorImportacion extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErrorImportacion';
  }
}

export class ErrorAlmacenNoDisponible extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErrorAlmacenNoDisponible';
  }
}
