
import React, { useState, useEffect } from "react";
import { Fab, Zoom } from "@mui/material"; // Zoom يعطي حركة دخول جميلة للزر
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const ScrollIcon = () => {
const [showScroll, setShowScroll] = useState(false);

useEffect (() => {
  const checkScroll = () => {
    // يظهر الزر بعد النزول لأسفل بمقدار 300 بيكسل
    if (!showScroll && window.pageYOffset > 300) {
      setShowScroll(true);
    } else if (showScroll && window.pageYOffset <= 300) {
      setShowScroll(false);
    }
  };

  window.addEventListener("scroll", checkScroll);
  return () => window.removeEventListener("scroll", checkScroll);
}, [showScroll]);

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

  return (
    <div>
    

<Zoom in={showScroll}>
  <Fab
    onClick={scrollToTop}
    color="primary"
    size="medium"
    aria-label="scroll back to top"
    sx={{
      position: "fixed",
      bottom: 25,
      right: 25,
      zIndex: 1000,
      // يمكنك تغيير اللون أو الحجم هنا
      backgroundColor: "primary.main", 
      "&:hover": { 
     backgroundColor: "primary.dark" }
    }}
  >


    <KeyboardArrowUpIcon />
  </Fab>
</Zoom>
    </div>
  );
}

export default ScrollIcon;

