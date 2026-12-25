import { PaneFilterDate } from '../panes/PaneFilterDate/PaneFilterDate';
import { PaneVisibilityFlag } from '../panes/PaneVisibilityFlag';
import { PaneVisibilityNumber } from '../panes/PaneVisibilityNumber';

export const SidebarFilters = () => {
  return (
    <div className="flex flex-col gap-6">
      <PaneVisibilityNumber />
      <PaneVisibilityFlag />
      <PaneFilterDate />
    </div>
  );
};
