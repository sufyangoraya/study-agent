
// This script assumes pdfjsLib is available globally from the CDN script in index.html
declare const pdfjsLib: any;

/**
 * Extracts text content from an array of PDF files.
 * @param files - An array of File objects, which should be PDFs.
 * @returns A Promise that resolves to a single string containing all extracted text.
 */
export async function extractTextFromPdfs(files: File[]): Promise<string> {
    const textPromises = files.map(file => {
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (event) => {
                if (event.target?.result) {
                    try {
                        const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
                        const pdf = await pdfjsLib.getDocument(typedarray).promise;
                        let fullText = '';

                        for (let i = 1; i <= pdf.numPages; i++) {
                            const page = await pdf.getPage(i);
                            const textContent = await page.getTextContent();
                            const pageText = textContent.items.map((item: any) => item.str).join(' ');
                            fullText += pageText + '\n\n'; // Add newlines to separate pages
                        }
                        resolve(fullText);
                    } catch (error) {
                        reject(new Error(`Error parsing PDF "${file.name}": ${error}`));
                    }
                } else {
                    reject(new Error(`Failed to read file "${file.name}"`));
                }
            };
            reader.onerror = () => reject(new Error(`FileReader error for file "${file.name}"`));
            reader.readAsArrayBuffer(file);
        });
    });

    try {
        const texts = await Promise.all(textPromises);
        return texts.join('\n\n--- NEW DOCUMENT ---\n\n'); // Separator for different documents
    } catch (error) {
        console.error("Error extracting text from one or more PDFs:", error);
        throw error; // Re-throw to be caught by the caller
    }
}
