import ChatSessionPage from '@/views/ChatSessionPage';

export default async function Page({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <ChatSessionPage sessionId={sessionId} />;
}
