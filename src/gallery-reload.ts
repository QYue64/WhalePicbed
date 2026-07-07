type DeleteReloadInput = {
  displayedBeforeDelete: number;
  deletedCount: number;
  pageSize: number;
  totalAfterDelete: number;
};

export function targetPageAfterDelete(input: DeleteReloadInput): number {
  const pageSize = Math.max(1, Math.floor(input.pageSize || 1));
  const targetVisibleCount = Math.max(1, input.displayedBeforeDelete);
  const targetPage = Math.max(1, Math.ceil(targetVisibleCount / pageSize));
  const totalPages = Math.max(1, Math.ceil(Math.max(0, input.totalAfterDelete) / pageSize));
  return Math.min(targetPage, totalPages);
}
