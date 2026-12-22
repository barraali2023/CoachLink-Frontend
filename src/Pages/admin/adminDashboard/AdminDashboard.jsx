//  التعامل مع json

//  =======================================================================================

// 1. المحتوى الرئيسي للأدمن
// 2. الشريط البرتقالي للتنبيه (Action Required)
// 3. شبكة الإحصائيات
import {
  Box,
  styled,

  Typography,
  Button,

  Paper,
   List, ListItem, ListItemIcon, ListItemText, Divider, Avatar  , alpha , useTheme
} from "@mui/material";
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { fetchAdminDashboardFromBackend, mapBackendAdminDashboardToLegacyShape } from "./api-aAdminDashboard";
import { useState, useEffect } from "react";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// أيقونات للمهام السريعة
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

// --- Styled Components ---




const StatCard = styled(Box)(({ theme }) => ({

  height: "135px",

 display: "flex",         
   flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(3),
  // height: "140px",           
  // width: "25%", 
   flex: 1,              
  maxWidth: "none !important",
  borderRadius: "16px",
  boxSizing: "border-box",   
  boxShadow: theme.palette.boxShadow.MuiCard,
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  
  "& .stat-label": {
    color: theme.palette.text.text4,
    fontSize: "0.85rem",
    fontStyle: "italic",
    marginBottom: "12px",
    display: "block",
    whiteSpace: "nowrap", 
  },
  "& .stat-value": {
    fontWeight: "900",
    fontSize: "2.2rem",
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },




}));











const StatLabel = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.text4,
  fontWeight: 500,
  marginBottom: theme.spacing(1),
  fontSize: "0.9rem",
}));

const StatValue = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.text4,
  fontWeight: "bold",
  fontSize: "2.2rem",
}));

const ActionBanner = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: "12px",
  backgroundColor: theme.palette.warningBanner ,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: theme.spacing(4),
  height: "50px",
  maxWidth :"1258px"
}));




const StatsContainercard = styled(Box)(({ theme }) => ({
  display: "flex",           
  flexDirection: "row",     
  gap: theme.spacing(3),    
  width: "100%",
  marginBottom: theme.spacing(4),

  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
  },
}));







const StatsContainer = styled(Box)(({ theme }) => ({
  // display: "flex",           
  // flexDirection: "row",     
  gap: theme.spacing(3),    
  width: "100%",
  marginBottom: theme.spacing(4),

  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
  },
}));



const AdminDashboard = () => {
const navigate = useNavigate();
const theme = useTheme();
const { t } = useTranslation('translation', { keyPrefix: 'adminDashboard' });
  // التعامل مع json

  const [stats, setStats] = useState({
    totalUsers: 0,
    coaches: 0,
    players: 0,
    pendingVerification: 0,
    activeSubscriptions: 0,
  });

// حالة المخطط البياني
  const [chartData, setChartData] = useState([]);


useEffect(() => {
    const loadDashboard = async () => {
      const apiResponse = await fetchAdminDashboardFromBackend();
      const mapped = mapBackendAdminDashboardToLegacyShape(apiResponse);
      if (mapped.stats) setStats(mapped.stats);
      setChartData(mapped.chartData);
    };
    loadDashboard();
  }, []);




  return (
    <StatsContainer>
      {/* =======================================================================================
    1. المحتوى الرئيسي للأدمن 
      =======================================================================================  */}

      <Typography
        variant="h3"
        sx={{ mb: 4, fontWeight: "bold", color: "text.text2" }}
      >
        {t("pageTitle")}
      </Typography>

      {/* =======================================================================================
2.  الشريط البرتقالي للتنبيه (Action Required)
      =======================================================================================  */}
      {stats.pendingVerification > 0 && (

       <ActionBanner elevation={0}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button 
              variant="contained" 
                onClick={() => navigate("/adminlayout/verify")}
              sx={{ bgcolor: "#000", color: "#fff", borderRadius: '8px', px: 3, '&:hover': { bgcolor: '#333'} }}
            >
              {t("reviewNow")}
            </Button>

            <Typography variant="body1" sx={{ fontWeight: 600, color: "#444" }}>
              {t("actionRequired", { count: stats.pendingVerification })}
            </Typography>
          </Box>
        </ActionBanner>
      )}


      {/* =======================================================================================
  3. شبكة الإحصائيات
      =======================================================================================  */}





      {/* شبكة الإحصائيات - توزيع مرن (3 في الصف الأول و 2 في الثاني كما في الفيغما) */}
      <StatsContainercard >





          <StatCard>
            <StatLabel>{t("totalUsers")}</StatLabel>
            <StatValue>{stats.totalUsers}</StatValue>
          </StatCard>


        <StatCard>
            <StatLabel>{t("coaches")}</StatLabel>
            <StatValue>{stats.coaches}</StatValue>
          </StatCard>


          <StatCard>
            <StatLabel>{t("players")}</StatLabel>
            <StatValue>{stats.players}</StatValue>
          </StatCard>
      
  </StatsContainercard>

        {/* الصف الثاني بطاقتين عريضتين */}
            <StatsContainercard >
          <StatCard>
            <Box sx={{ display: "flex", gap: 0.8 }}>
              <StatLabel sx={{ color: "#F2994A" }}>{t("pending")}</StatLabel>
              <StatLabel>{t("verification")}</StatLabel>
            </Box>
            <StatValue>{stats.pendingVerification}</StatValue>
          </StatCard>



          <StatCard>
            <StatLabel>{t("activeSubscriptions")}</StatLabel>
            <StatValue>{stats.activeSubscriptions}</StatValue>
          </StatCard>
        </StatsContainercard>





    {/* Quick Actions */}
    

        <StatsContainercard>
          <Box
          sx={{flex: 1,      
   flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",width:"50%"
  }}>
          <Paper sx={{ p: 3, borderRadius: '16px', height: '100%', border: `1px solid ${theme.palette.divider}` }} elevation={0}>

          
            <Typography variant="h6" fontWeight="bold" gutterBottom>{t("quickActions")}</Typography>

            <List>

              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1)}}><AssignmentIndIcon color="primary" /></Avatar></ListItemIcon>
                <ListItemText primary={t("reviewNewCoaches")} />
              </ListItem>

              <Divider variant="inset" component="li" />

              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}><AssessmentIcon color="primary" /></Avatar></ListItemIcon>
                <ListItemText primary={t("generateReports")} />
              </ListItem>

              <Divider variant="inset" component="li" />

              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}><AccountBalanceWalletIcon color="primary" /></Avatar></ListItemIcon>
                <ListItemText primary={t("updateBillingInfo")} secondary={t("updateBillingInfoSub")} />
              </ListItem>

            </List>

          </Paper>
</Box>
    




      {/* Platform Analytics (Chart) */}
      
        <Box
          sx={{ flex: 1,              
   flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  width:"50%"
  }}>
          <Paper sx={{ p: 3, borderRadius: '20px', border: `1px solid ${theme.palette.divider}` }} elevation={0}>

           <Typography variant="body1" fontWeight="bold"  sx={{ color: 'text.text4' }}>{t("platformAnalytics")}</Typography>
           <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>{t("userGrowth")}</Typography>
               
           <Box sx={{ width: '100%', height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F2994A" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#2F80ED" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} fontSize={10}
                     label={{ value: t("timeAxis"), position: 'insideBottomRight', offset: -5, fontSize: 10 }} />
              <YAxis hide />
              <Tooltip />
              <Area type="monotone" dataKey="users" stroke="#2F80ED" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" />
            </AreaChart>
          </ResponsiveContainer>
           </Box>
         
         
          </Paper>
          </Box>


      </StatsContainercard>






    </StatsContainer>
  );
};

export default AdminDashboard;
