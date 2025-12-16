import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, useColorScheme } from 'react-native';
import { WebView } from 'react-native-webview';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeStringify from 'rehype-stringify';

interface Props {
  value: string;
}

export function MarkdownContent({ value }: Props) {
  const colorScheme = useColorScheme();

  if (Platform.OS === 'web') {
    const [html, setHtml] = useState('');
    useEffect(() => {
      unified()
        .use(remarkParse)
        .use(remarkMath)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeKatex)
        .use(rehypeHighlight)
        .use(rehypeStringify)
        .process(value)
        .then((file) => setHtml(String(file)));
    }, [value]);

    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.webContainer}>
        <style>{`@import 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';`}</style>
        <div
          style={{ color: colorScheme === 'dark' ? '#e2e8f0' : '#0f172a', lineHeight: 1.5 }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </ScrollView>
    );
  }

  const html = `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css" />
    <style>body { padding: 16px; color: ${colorScheme === 'dark' ? '#e2e8f0' : '#0f172a'}; background: transparent; }</style>
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/marked-katex-extension/lib/index.umd.js"></script>
    <script>marked.use(markedKatex());</script>
  </head>
  <body>
    <div id="root"></div>
    <script>
      const raw = ${JSON.stringify(value)};
      document.getElementById('root').innerHTML = marked.parse(raw);
    </script>
  </body>
  </html>`;

  return <WebView originWhitelist={['*']} source={{ html }} style={{ flex: 1 }} />;
}

const styles = StyleSheet.create({
  webContainer: {
    padding: 16
  }
});
