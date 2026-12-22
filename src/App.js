import { Routes, Route } from "react-router-dom";

// home folder
import AboutUsPage from "./Pages/home/AboutUsPage";
import HomePage from "./Pages/home/HomePages";

// signin folder
import SignInPage from "./Pages/signIn/SignInPage";
// sign up
import SignUpPage from "./Pages/signup/SignUpPage";

// profile Player shared
import ProfilePlayerShared from "./Pages/profilePlayerShared/ProfilePlayerShared";



// admin folder
import AdminLayout from "./Pages/admin/adminLayout/AdminLayout";
import AdminDashboard from "./Pages/admin/adminDashboard/AdminDashboard";
import AdminVerification from "./Pages/admin/adminVerification/AdminVerification";
// player folder
import CoachesList from "./Pages/player/continuAsPlayer/coacheslist/CoachesList";
import CoachProfile from "./Pages/player/continuAsPlayer/coachProfile/CoachProfile";
import PaymentSuccess from "./Pages/player/continuAsPlayer/payment/PaymentSuccess";
import PaymentCancel from "./Pages/player/continuAsPlayer/payment/PaymentCancel";
import QuestionPlayer from "./Pages/player/continuAsPlayer/questionPlayer/QuestionPlayer";
import PlayerLayout from "./Pages/player/playerlayout/playerLayout/PlayerLayout";

import DashboardPlayer from "./Pages/player/playerlayout/dashboardPlayer/DashboardPlayer";
import MessagesPlayer from "./Pages/player/playerlayout/messagesPlayer/MessagesPlayer";
import NutiritionProgramPlayer from "./Pages/player/playerlayout/nutiritionProgramPlayer/NutiritionProgramPlayer";
import Workout from "./Pages/player/playerlayout/workout/Workout";
import ProfilePlayerPrivate from "./Pages/player/playerlayout/profilePlayerPrivate/ProfilePlayerPrivate";

// coach folder

import CoachLayout from "./Pages/coach/coachlayout/coachLayout/CoachLayout";
import DashboardCoach from "./Pages/coach/coachlayout/dashboardCoach/DashboardCoach";
import Player from "./Pages/coach/coachlayout/player/Player";
import  ProfilePlayerView from "./Pages/coach/coachlayout/player/profilePlayerView/ProfilePlayerView";

import CreateProgram from "./Pages/coach/coachlayout/createProgram/CreateProgram";
import NutiritionProgramCoach from "./Pages/coach/coachlayout/nutiritionProgramCoach/NutiritionProgramCoach";
import SubscriptionPlans from "./Pages/coach/coachlayout/subscriptionPlans/SubscriptionPlans";
import MessageCoach from "./Pages/coach/coachlayout/messageCoach/MessageCoach";
import ProfileCoachprivate from "./Pages/coach/coachlayout/profile/ProfileCoachprivate";

import QusetionCoach from "./Pages/coach/QusetionCoach/QuestionCoach";

import { ThemeContextProvider } from "./Theme/ThemeContext";

// استيراد مكون الزر  تبديل الثيم
import Icondarkorlight from "./Theme/Icondarkorlight";

import ScrollIcon from "./component/scrollIcon";

function App() {
  return (
    <div>
      {/* 
    الناقل السريع يسمح لأي زر في أي صفحة بعيدة   مباشرة  سحب دالة التبديل منه، دون الحاجة لتمريرها عبر كل  المكونات يدوياContext */}
      <ThemeContextProvider>
        <Icondarkorlight />

        <ScrollIcon />
        <>
          <Routes>
            {/* home folder */}
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="about-us" element={<AboutUsPage />} />
            {/* signin folder + sign up */}
            <Route path="sign-in" element={<SignInPage />} />
            <Route path="sign-up" element={<SignUpPage />} />




               {/* profile Player shared */}
             <Route path="/profile-player-shared" element={<ProfilePlayerShared />} />




            {/* admin folder */}

            <Route path="/adminlayout" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="verify" element={<AdminVerification />} />
            </Route>

 {/* ProfilePlayer */}

            {/* // player folder */}

            {/* هيدول مسارين Stripe الحقيقي بيحوّل المستخدم لهم تلقائياً بعد الدفع
                (success_url/cancel_url مكتوبين حرفياً بـ subscriptions/views.py) */}
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />

            <Route path="/CoachesList" element={<CoachesList />} />
            <Route path="/coach-profile" element={<CoachProfile />} />
            <Route path="/question-player" element={<QuestionPlayer />} />

            {/* layout */}
            <Route path="/playerlayout" element={<PlayerLayout />}>
              <Route index element={<DashboardPlayer />} />
              <Route path="workout" element={<Workout />} />
              <Route
                path="nutirition-program-player"
                element={<NutiritionProgramPlayer />}
              />

              <Route path="messages-player" element={<MessagesPlayer />} />
               <Route path="profile-player-private" element={<ProfilePlayerPrivate />} />


            </Route>

            {/* coach folder */}

            <Route path="/coachlayout" element={<CoachLayout />}>
              <Route index element={<DashboardCoach />} />
              <Route path="player" element={<Player />} />
              <Route
                path="profile-player-view"
                element={<ProfilePlayerView />}
              />
              <Route path="create-program" element={<CreateProgram />} />
              <Route
                path="nutirition-program-coach"
                element={<NutiritionProgramCoach />}
              />
              <Route
                path="subscription-plans"
                element={<SubscriptionPlans />}
              />
              <Route path="messages-coach" element={<MessageCoach />} />
              <Route
                path="profile-coach-private"
                element={<ProfileCoachprivate />}
              />
            </Route>
            <Route path="qusetion-coach" element={<QusetionCoach />} />
          </Routes>
        </>
      </ThemeContextProvider>
    </div>
  );
}

export default App;
