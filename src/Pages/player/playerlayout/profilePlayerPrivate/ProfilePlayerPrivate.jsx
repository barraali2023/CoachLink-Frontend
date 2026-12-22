import React from "react";
import { useOutletContext } from "react-router-dom";
import ProfilePlayerShared from "../../../profilePlayerShared/ProfilePlayerShared";

const DashboardCoach = () => {
  const { playerProfileId } = useOutletContext();
  return(
<>

<ProfilePlayerShared selfPlayerProfileId={playerProfileId} />








</>
  );
};

export default DashboardCoach;
