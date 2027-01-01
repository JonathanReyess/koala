import { Hero } from "@/components/Hero";
import { useNavigate } from "react-router-dom";

const prepareLearning = () => {
  // A failed speculative import can be retried on navigation.
  void import("./Learn").catch(() => {});
};

const Index = () => {
  const navigate = useNavigate();

  const handleStartLearning = () => {
    navigate("/learn");
  };

  return <Hero onStartLearning={handleStartLearning} onPrepareLearning={prepareLearning} />;
};

export default Index;
