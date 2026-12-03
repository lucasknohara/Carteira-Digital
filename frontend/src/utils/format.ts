export function centsToBRL(value: string | number | bigint | undefined): string {
  if (value === undefined || value === null || value === '') return 'R$ 0,00';
  try {
    const cents = BigInt(value);
    const negative = cents < 0n;
    const absolute = negative ? -cents : cents;
    const reais = absolute / 100n;
    const centavos = (absolute % 100n).toString().padStart(2, '0');
    const formattedReais = reais.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${negative ? '- ' : ''}R$ ${formattedReais},${centavos}`;
  } catch {
    return 'R$ 0,00';
  }
}

export function currencyInputToCents(input: string): string {
  const clean = input.trim().replace(/R\$\s?/i, '').replace(/\s/g, '');
  if (!clean) throw new Error('Informe o valor da transferência.');

  let normalized = clean;
  if (clean.includes(',')) {
    normalized = clean.replace(/\./g, '').replace(',', '.');
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    throw new Error('Informe um valor válido, por exemplo 125,90.');
  }

  const [whole, fraction = ''] = normalized.split('.');
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (cents <= 0n) throw new Error('O valor precisa ser maior que zero.');
  return cents.toString();
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data indisponível';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

export function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
}

export function pixKeyValue(key: { chave?: string; chavePix?: string }): string {
  return key.chave ?? key.chavePix ?? '';
}
