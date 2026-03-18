import Head from 'next/head';
import ChatApp from '../components/chat/ChatApp';

export default function Home() {
  return (
    <>
      <Head>
        <title>Aviora GPT - Advanced AI Assistant</title>
        <meta name="description" content="Aviora GPT - Your advanced AI assistant powered by cutting-edge AI technology." />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>
      <ChatApp />
    </>
  );
}
