import DashboardIcon from '@mui/icons-material/Dashboard';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import BarChartIcon from '@mui/icons-material/BarChart';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import SensorsIcon from '@mui/icons-material/Sensors';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TodayIcon from '@mui/icons-material/Today';
import DateRangeIcon from '@mui/icons-material/DateRange';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PeopleIcon from '@mui/icons-material/People';
import SendIcon from '@mui/icons-material/Send';
import PersonIcon from '@mui/icons-material/Person';
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';

import waterManagement from '../Assets/Logos/11024-removebg-preview.png';
import storageMonitoring from '../Assets/Logos/2212.i121.022.P.m005.c33.isometric_water_purification_technology_set-removebg-preview.png';
import performanceInsights from '../Assets/Logos/4odv_dpna_211112-removebg-preview.png';

// The server sends icon/image *keys* (see server/src/config/appContent.js);
// these maps turn them into bundled assets.
const MENU_ICONS = {
  dashboard: DashboardIcon,
  tank: WaterDropIcon,
  chart: BarChartIcon,
  list: FormatListBulletedIcon,
  live: SensorsIcon,
  report: AssessmentIcon,
  day: TodayIcon,
  week: DateRangeIcon,
  month: CalendarMonthIcon,
  users: PeopleIcon,
  send: SendIcon,
  person: PersonIcon,
};

const SLIDE_IMAGES = { waterManagement, storageMonitoring, performanceInsights };

export const getMenuIcon = (key) => MENU_ICONS[key] || CircleOutlinedIcon;
export const getSlideImage = (key) => SLIDE_IMAGES[key] || null;
