const MAX_INPUT_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const DEFAULT_MAX_DIMENSION = 800;
const DEFAULT_TARGET_MAX_BYTES = 150 * 1024; // 150 KB alvo
const DEFAULT_HARD_MAX_BYTES = 300 * 1024; // 300 KB limite rígido (folga para 1 MB do Firestore)

export interface CompressImageOptions {
  maxDimension?: number;
  targetMaxBytes?: number;
  hardMaxBytes?: number;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível ler a imagem selecionada.'));
    };
    img.src = objectUrl;
  });
}

function supportsWebP(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    testCanvas.width = 1;
    testCanvas.height = 1;
    const result = testCanvas.toDataURL('image/webp', 0.8);
    return result.startsWith('data:image/webp');
  } catch {
    return false;
  }
}

function renderToDataUrl(
  img: HTMLImageElement,
  maxDimension: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const { width, height } = img;
  let targetWidth = width;
  let targetHeight = height;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      targetWidth = maxDimension;
      targetHeight = Math.max(1, Math.round((height * maxDimension) / width));
    } else {
      targetHeight = maxDimension;
      targetWidth = Math.max(1, Math.round((width * maxDimension) / height));
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível processar a imagem no navegador.');
  }

  // Evita fundo preto em PNGs transparentes quando o fallback JPEG é usado
  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Redimensiona (máx. 800px) e comprime a imagem no client-side diretamente para
 * Data URL Base64 (WebP com fallback JPEG), ajustando qualidade e dimensões
 * automaticamente para manter o documento Firestore leve (alvo <= 150 KB).
 */
export async function compressImageToDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
  }

  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error('A imagem original excede o limite de 15 MB.');
  }

  const maxDimension = Math.min(800, options.maxDimension ?? DEFAULT_MAX_DIMENSION);
  const targetMaxBytes = options.targetMaxBytes ?? DEFAULT_TARGET_MAX_BYTES;
  const hardMaxBytes = options.hardMaxBytes ?? DEFAULT_HARD_MAX_BYTES;

  const img = await loadImageFromFile(file);
  const mimeType: 'image/webp' | 'image/jpeg' = supportsWebP() ? 'image/webp' : 'image/jpeg';

  const dimensionSteps = Array.from(
    new Set([maxDimension, Math.min(maxDimension, 640), Math.min(maxDimension, 480)])
  );
  const primaryQualities = [0.8, 0.7, 0.6, 0.5, 0.4, 0.35];
  const fallbackQualities = [0.7, 0.55, 0.45, 0.35];

  let smallestDataUrl = '';

  for (let dIdx = 0; dIdx < dimensionSteps.length; dIdx += 1) {
    const dim = dimensionSteps[dIdx];
    const qualities = dIdx === 0 ? primaryQualities : fallbackQualities;

    for (const quality of qualities) {
      const candidate = renderToDataUrl(img, dim, mimeType, quality);
      if (!smallestDataUrl || candidate.length < smallestDataUrl.length) {
        smallestDataUrl = candidate;
      }
      if (candidate.length <= targetMaxBytes) {
        return candidate;
      }
    }
  }

  if (smallestDataUrl && smallestDataUrl.length <= hardMaxBytes) {
    return smallestDataUrl;
  }

  throw new Error(
    'A imagem ficou muito grande mesmo após a compressão. Escolha outra imagem ou cole um link externo.'
  );
}
