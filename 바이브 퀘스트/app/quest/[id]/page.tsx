import { notFound } from 'next/navigation';
import { getQuestById } from '@/lib/quests';
import QuestPlayClient from '@/components/QuestPlayClient';

interface Props {
  params: { id: string };
}

export default function QuestPage({ params }: Props) {
  const quest = getQuestById(params.id);
  if (!quest) notFound();

  return <QuestPlayClient quest={quest} />;
}
