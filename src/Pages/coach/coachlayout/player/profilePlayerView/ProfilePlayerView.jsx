import React from "react";
import ProfilePlayerShared from "../../../../profilePlayerShared/ProfilePlayerShared";
import { useLocation } from "react-router-dom";

const ProfilePlayerView = () => {
    const location = useLocation();
  const targetUserId = location.state?.targetUserId || null; // التقاط الـ ID

  return(
<>
 <ProfilePlayerShared targetUserId={targetUserId} />

</>
  );
};

export default ProfilePlayerView;
