import React from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis, XAxis } from 'recharts';
import { Box, useTheme } from '@mui/material';

const WeightChart = ({ chartData = [] }) => {
  const theme = useTheme();
  const mainColor = theme.palette.primary.main;
    // إذا لم يقم اللاعب بتسجيل أي وزن بعد، نضع نقاطاً بيانية افتراضية  كاحتياطي
  const data = chartData.length > 0 ? chartData : [{ v: 76 }, { v: 76 }];

return (
    <Box sx={{ width: '100%', height: 120, mt: 2 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            {/* إنشاء التدرج اللوني من الأزرق إلى الشفاف */}
            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={mainColor} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={mainColor} stopOpacity={0}/>
            </linearGradient>
          </defs>
           {/* إخفاء المحاور */}
          <XAxis hide />
          <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />

           <Area
            type="monotone" // لجعل الخط منحني وناعم
            dataKey="v"
            stroke={mainColor}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorWeight)" // استدعاء التدرج
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default WeightChart;