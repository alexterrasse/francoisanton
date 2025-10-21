const pdf = require('pdf-parse');

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('Erreur lors de l\'extraction du texte PDF:', error);
    throw new Error('Impossible d\'extraire le texte du PDF');
  }
}

export async function extractTextFromPDFUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    return await extractTextFromPDF(buffer);
  } catch (error) {
    console.error('Erreur lors de l\'extraction du texte PDF depuis URL:', error);
    throw new Error('Impossible d\'extraire le texte du PDF depuis l\'URL');
  }
}
