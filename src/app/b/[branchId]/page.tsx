const PublicBranchPlaceholderPage = async ({
  params,
}: {
  params: Promise<{ branchId: string }>;
}) => {
  const { branchId } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">
          Live Queue Coming Soon
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Branch <span className="font-mono">{branchId}</span> will be live in
          Sprint 2.
        </p>
      </div>
    </main>
  );
};

export default PublicBranchPlaceholderPage;
