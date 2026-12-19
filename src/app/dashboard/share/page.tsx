import { BranchQr, buildBranchPublicUrl } from '@/modules/share';

const SharePage = () => {
  const url = buildBranchPublicUrl('https://queueos.app', 'default-branch');
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">
        Share Branch Queue
      </h1>
      <BranchQr url={url} />
    </div>
  );
};

export default SharePage;
