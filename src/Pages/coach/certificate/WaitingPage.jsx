// مابدو api 
import React from 'react';
import { Typography, Box, Stack, styled } from '@mui/material';
import { VerificationIconCustom } from '../../../component/Icon';
import { useTranslation } from 'react-i18next';


const RootWrapper = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '80vh',
  backgroundColor: theme.palette.background.default, 
  padding: theme.spacing(3),
}));

// const ImageContainer = styled(Box)(({ theme }) => ({
//  width: '320px', 
//  height: '320px',
//   marginBottom: theme.spacing(0),
//   display: 'flex',
//   justifyContent: 'center',
//   alignItems: 'center',
  
//  '& img': {
//     width: '100%',
//     height: '100%',
//     objectFit: 'contain',
    
//     filter: 'drop-shadow(0px 20px 40px rgba(0,0,0,0.1))',
//   }
// }));




const ContentStack = styled(Stack)(({ theme }) => ({
  alignItems: 'center',
  textAlign: 'center',
  maxWidth: '600px', 
}));







const MainTitle = styled(Typography)(({ theme }) => ({
  fontWeight: 900,
  fontSize: '2.8rem',
   color: theme.palette.text.text1,
 
 lineHeight: 1.1,
  letterSpacing: '-1.5px', 
  marginBottom: theme.spacing(3),
  marginTop: '-20px', 
  
}));





const DescriptionText = styled(Typography)(({ theme }) => ({
    fontSize: '1.15rem',
  color: '#4B5563', 
  lineHeight: 1.8,
  fontWeight: 500,
  maxWidth: '520px',
  opacity: 0.9,
 
}));


const IconContainer = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(3),
 
  '& svg': {
    width: '120px',
    height: '120px',
  }
}));

// ===============================================================================
// المكون الأساسي (Component)
// ===============================================================================

const WaitingPage = () => {
  const { t } = useTranslation("translation", { keyPrefix: "waitingPage" });
  return (
    <RootWrapper>
      <ContentStack spacing={2}>
        
        {/* قسم الأيقونة/الصورة */}
        
        <IconContainer>
          <VerificationIconCustom   />
        </IconContainer>


        {/* العنوان */}
        <MainTitle variant="h4">
          {t("titleLine1")} <br /> {t("titleLine2")}
        </MainTitle>

        {/* النص الوصفي */}
        <DescriptionText>
          {t("description")}
        </DescriptionText>

      </ContentStack>
    </RootWrapper>
  );
};

export default WaitingPage;