// const API = "https://initpayment-svzwfxor2q-uc.a.run.app"; 

// export async function startCheckout(pkg) {
//   const amount = Number(pkg.price.replace(/[^\d]/g, ""));

//   const res = await fetch(`${API}/initPayment`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       amount,
//       description: `${pkg.name} – Mentor package`,
//     }),
//   });

//   if (!res.ok) {
//     const { error } = await res.json().catch(() => ({}));
//     throw new Error(error || "InitPayment failed");
//   }

//   const { paymentId } = await res.json();

//   window.location.href = `https://servicestest.ameriabank.am/VPOS/Payments/Pay?id=${paymentId}&lang=en`;
// }
