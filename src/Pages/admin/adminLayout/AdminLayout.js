// مابدو api
  // 1.   القائمة الجانبية ثابتة
  // 2.  عرض الصفحات المتغيرة (Dashboard أو Verification)
import { Box } from '@mui/material';
import Sidebar from '../../../component/Sidebar';

import { DashboardIconCustom, VerificationIconCustom } from '../../../component/Icon';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';


const AdminLayout = () => {
  const { t } = useTranslation('translation', { keyPrefix: 'adminLayout' });
  const adminMenu = [
    { text: t('sidebarDashboard'), icon: <DashboardIconCustom/>, path: '/adminlayout/dashboard' , color : "red" },
    { text: t('sidebarVerification'), icon: <VerificationIconCustom />, path: '/adminlayout/verify', color : "verify" },

  ];

  return (

    <Box sx={{ display: 'flex', backgroundColor: 'background.default', minHeight: '100vh' }}>

      {/* =======================================================================================
      1.   القائمة الجانبية ثابتة
      =======================================================================================  */}
      <Sidebar userRole={t('adminLabel')} menuItems={adminMenu} />

      {/* =======================================================================================
      2.  عرض الصفحات المتغيرة (Dashboard أو Verification)
      =======================================================================================  */}
    

       <Box component="main" sx={{ 
        flexGrow: 1, 
        p: { xs: 2, md: 5 }, 
        pt: 8,
        width: { sm: `calc(100% - 260px)` } ,// افترضنا أن عرض الـ Sidebar هو 240px
        
        }}>


        <Outlet /> 
      </Box>
    </Box>
  );
};

export default AdminLayout;
