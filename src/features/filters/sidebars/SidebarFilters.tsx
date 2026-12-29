import { PaneCalendarMode } from '../panes/PaneCalendarMode';
import { PaneFilterDate } from '../panes/PaneFilterDate/PaneFilterDate';
import { PaneVisibilityFlag } from '../panes/PaneVisibilityFlag';
import { PaneVisibilityHighlight } from '../panes/PaneVisibilityHighlight';
import { PaneVisibilityNumber } from '../panes/PaneVisibilityNumber';

export const SidebarFilters = () => {
  return (
    <div className="flex flex-col gap-6">
      <PaneCalendarMode />
      <PaneVisibilityNumber />
      <PaneVisibilityFlag />
      <PaneVisibilityHighlight />
      <PaneFilterDate />
    </div>
  );
};
