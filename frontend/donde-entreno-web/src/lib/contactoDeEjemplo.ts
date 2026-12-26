/*
  Los clubes y profes de muestra llevan un correo de un dominio reservado
  (.example, RFC 2606): no existe ni puede existir, así que nadie real
  recibe un mensaje por error. Un teléfono inventado, en cambio, puede ser
  de alguien.
*/
export function esContactoDeEjemplo(email?: string | null): boolean {
  return Boolean(email?.trim().toLowerCase().endsWith(".example"));
}
