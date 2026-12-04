"use client";

import { ToastContainer } from "react-toastify";

export function Toaster() {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={4000}
      hideProgressBar
      closeOnClick
      theme="dark"
    />
  );
}
