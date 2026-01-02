
/**
 * Converts markdown text to HTML for proper formatting in Word documents
 */
const markdownToHtml = (markdown: string): string => {
  let html = markdown;

  // Convert headers (h1-h6) - Must be done from longest to shortest to avoid partial matches
  html = html.replace(/^###### (.*$)/gim, '<h6>$1</h6>');
  html = html.replace(/^##### (.*$)/gim, '<h5>$1</h5>');
  html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

  // Convert bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/___(.+?)___/g, '<strong><em>$1</em></strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');

  // Convert code blocks
  html = html.replace(/```([a-z]*)\n([\s\S]*?)```/g,
    '<pre style="background-color: #f3f4f6; padding: 12px; border-radius: 6px; border: 1px solid #d1d5db; overflow-x: auto;"><code>$2</code></pre>');

  // Convert inline code
  html = html.replace(/`(.+?)`/g, '<code style="background-color: #f3f4f6; padding: 2px 6px; border-radius: 3px; font-family: monospace; font-size: 0.9em;">$1</code>');

  // Convert links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color: #2563eb; text-decoration: underline;">$1</a>');

  // Convert unordered lists
  html = html.replace(/^\* (.+)$/gim, '<li>$1</li>');
  html = html.replace(/^- (.+)$/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul style="margin-left: 20px;">$1</ul>');

  // Convert ordered lists
  html = html.replace(/^\d+\. (.+)$/gim, '<li>$1</li>');

  // Convert blockquotes
  html = html.replace(/^> (.+)$/gim, '<blockquote style="border-left: 4px solid #d1d5db; padding-left: 16px; margin: 12px 0; color: #6b7280; font-style: italic;">$1</blockquote>');

  // Convert line breaks to paragraphs
  const paragraphs = html.split('\n\n');
  html = paragraphs.map(p => {
    // Don't wrap if already wrapped in HTML tags
    if (p.trim().startsWith('<')) {
      return p;
    }
    // Replace single line breaks with <br>
    const withBreaks = p.replace(/\n/g, '<br>');
    return `<p style="margin: 8px 0;">${withBreaks}</p>`;
  }).join('');

  return html;
};

export const downloadAsDoc = (text: string, filename: string = 'chat-response.doc') => {
  // Convert markdown to HTML
  const formattedContent = markdownToHtml(text);

  // Create HTML structure that Microsoft Word recognizes
  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>Chat Export</title>
      <style>
        body {
          font-family: 'Calibri', 'Arial', sans-serif;
          line-height: 1.6;
          color: #1f2937;
          max-width: 800px;
          margin: 0 auto;
        }
        h1 { 
          color: #1f2937; 
          font-size: 24pt; 
          margin-top: 16px; 
          margin-bottom: 12px;
          font-weight: bold;
        }
        h2 { 
          color: #374151; 
          font-size: 20pt; 
          margin-top: 14px; 
          margin-bottom: 10px;
          font-weight: bold;
        }
        h3 { 
          color: #4b5563; 
          font-size: 16pt; 
          margin-top: 12px; 
          margin-bottom: 8px;
          font-weight: bold;
        }
        h4 { 
          color: #6b7280; 
          font-size: 14pt; 
          margin-top: 10px; 
          margin-bottom: 6px;
          font-weight: bold;
        }
        h5 { 
          color: #6b7280; 
          font-size: 12pt; 
          margin-top: 8px; 
          margin-bottom: 6px;
          font-weight: bold;
        }
        h6 { 
          color: #9ca3af; 
          font-size: 11pt; 
          margin-top: 8px; 
          margin-bottom: 4px;
          font-weight: bold;
        }
        p {
          margin: 8px 0;
          font-size: 11pt;
        }
        ul, ol {
          margin: 8px 0;
          padding-left: 24px;
        }
        li {
          margin: 4px 0;
          font-size: 11pt;
        }
        code {
          font-family: 'Consolas', 'Courier New', monospace;
        }
        pre {
          font-family: 'Consolas', 'Courier New', monospace;
          font-size: 10pt;
          line-height: 1.4;
        }
        strong {
          font-weight: bold;
        }
        em {
          font-style: italic;
        }
      </style>
    </head>
    <body>
      <div style='padding: 20px;'>
        <h2 style='color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 8px;'>Legal Consultant Response</h2>
        <div style='margin-top: 20px;'>
          ${formattedContent}
        </div>
        <br />
        <hr style='border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;' />
        <footer style='font-size: 9pt; color: #9ca3af; text-align: center;'>
          Exported on ${new Date().toLocaleString()}
        </footer>
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
