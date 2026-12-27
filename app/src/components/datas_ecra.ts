const FORMATO_DATA_HORA = new Intl.DateTimeFormat("pt-PT", {
  dateStyle: "short",
  timeStyle: "short",
});

export function formatarDataHora(valorIso: string): string {
  const momento = new Date(valorIso);
  if (Number.isNaN(momento.getTime())) {
    return valorIso;
  }
  return FORMATO_DATA_HORA.format(momento);
}
