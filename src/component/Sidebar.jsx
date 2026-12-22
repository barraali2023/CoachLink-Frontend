// 1.   الجزء العلوي: البروفايل 
// 2.  الروابط الوسطى 
// 3.  الجزء السفلي: الإعدادات والخروج 
import React, { useState } from "react";
import { styled, Box, Avatar, Typography, Divider , List , ListItemText , ListItemIcon , Paper, ListItemButton } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SettingsIconCustom, LogoutIconCustom } from './Icon';
import ConfirmLogoutModal from "./ConfirmLogoutModal";
import SettingsModal from "./SettingsModal";

// --- Styled Components ---
const SidebarContainer = styled(Paper)(({ theme }) => ({
  width: '13%',
height: 'calc(100vh - 40px)',   
  position: 'sticky',             
  top: '20px',          



  margin: '20px',
  borderRadius: '24px',
  display: 'flex',

  flexDirection: 'column',
  padding: theme.spacing(3, 1),
   backgroundColor: theme.palette.sidebar.bg, 
  border: `1px solid ${theme.palette.divider}`,
  maxWidth: 'none !important', 
}));


const NavItem = styled(ListItemButton , {shouldForwardProp: (prop) => prop !== 'active',})(({ theme, active }) => ({
  borderRadius: '12px',
  marginBottom: '8px',
  marginRight: '8px',
  marginLeft: '8px',

transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
  // 1. لون الخلفية عند التفعيل (أزرق فاتح جداً)
  backgroundColor: active ? theme.palette.sidebar.itemActiveBg : 'transparent', 
  

  // 2. لون النص عند التفعيل (أزرق غامق)
  color: active ? theme.palette.sidebar.itemActiveText : theme.palette.text.text4,



  '& .MuiListItemIcon-root': {
   // 3. توحيد لون الأيقونة مع النص ()
 color: active ? theme.palette.sidebar.itemActiveText : theme.palette.text.text4,
    minWidth: '40px',

  },
  '&:hover': {
    // 4. تحسين لون الهوفر ليكون متناسقاً
    backgroundColor: active ? theme.palette.sidebar.itemActiveBg : theme.palette.sidebar.itemHoverBg,
    opacity: 0.9,
  
  }, 
    '& .MuiListItemText-primary': {
    fontWeight: active ? 700 : 500,
    fontSize: '0.9rem',
  },


}));


const Sidebar = ({ userRole, userAvatar, menuItems, color }) => {
   const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation('translation', { keyPrefix: 'sidebar' });

 const [openLogoutModal, setOpenLogoutModal] = useState(false);
 const [openSettingsModal, setOpenSettingsModal] = useState(false);

  //  دالة تنفيذ تسجيل الخروج الفعلي
  const handleConfirmLogout = () => {
    localStorage.removeItem("currentUserId");
    localStorage.removeItem("currentUser");
    setOpenLogoutModal(false);
    navigate("/sign-in"); // التوجيه لصفحة تسجيل الدخول
  };


  return (
    <SidebarContainer elevation={0} variant="outlined">


      {/* =======================================================================================
      1.   الجزء العلوي: البروفايل 
      =======================================================================================  */}
       <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, px: 2 }}>
    
        <Avatar src={userAvatar} sx={{ width: 35, height: 35, bgcolor: 'primary.main', fontWeight: 'bold' }}>
  {userRole ? userRole.split(':').pop().trim().charAt(0).toUpperCase() : "U"}
</Avatar>

        <Typography variant="body1" fontWeight="bold" sx={{ color: 'text.text2', textTransform: 'capitalize' }}>
          {userRole}
        </Typography>
</Box>
      <Divider sx={{ mb: 2 }} />



      {/* =======================================================================================
       2.  الروابط الوسطى 
        =======================================================================================  */}

    
      <List sx={{ flexGrow: 1 }}>

        {menuItems.map((item) => {
     // 1. تطابق كامل للمسار
        
       const currentPath = location.pathname.toLowerCase();
const itemPath = item.path.toLowerCase();

const isActive = item.path.startsWith('/') 
  ? currentPath === itemPath 
  : currentPath.includes(itemPath);

      return (
            <NavItem 
              key={item.text} 
              active={isActive}
              onClick={() => navigate(item.path)}
            >





          <ListItemIcon>
  {React.cloneElement(item.icon, { 
    sx: { 
    
      ...item.icon.props.sx, 
        color: isActive ? 'inherit' : (item.icon.props.sx?.color || 'text.text4')
    } 
  })}
</ListItemIcon>




          <ListItemText primary={item.text} />
            {/* <ListItemText primary={item.text} primaryTypographyProps={{  fontWeight: isActive ? 700 : 500 , fontSize: '0.9rem' }} /> */}
          </NavItem>
            );
        })}


      </List>



      {/* =======================================================================================
      3.  الجزء السفلي: الإعدادات والخروج 
     =======================================================================================  */}
  
      <Divider sx={{ mb: 2 }} />
      
      
      
      <List>
        <NavItem onClick={() => setOpenSettingsModal(true)}>
          <ListItemIcon>< SettingsIconCustom /></ListItemIcon>
          <ListItemText primary={t("settings")} />
        </NavItem>
        <NavItem sx={{ color: 'error.main' }}   onClick={() => setOpenLogoutModal(true)}>
          <ListItemIcon>< LogoutIconCustom />
          </ListItemIcon>
          <ListItemText primary={t("logout")}  />
        </NavItem>
      </List>


        <ConfirmLogoutModal
        open={openLogoutModal}
        onClose={() => setOpenLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />

      <SettingsModal
        open={openSettingsModal}
        onClose={() => setOpenSettingsModal(false)}
      />

    </SidebarContainer>

  );
};

export default Sidebar;