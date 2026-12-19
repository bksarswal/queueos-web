export const buildBranchPublicUrl = (
  origin: string,
  branchId: string,
): string => {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/b/${branchId}`;
};
