import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const navigate = useNavigate();

  // Temporarily redirect to home since auth is disabled
  useEffect(() => {
    navigate("/", { replace: true });
  }, [navigate]);

  return null;
}
