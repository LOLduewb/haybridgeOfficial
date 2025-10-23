import { useState, useEffect } from "react";

export default function useLocalData(fileName) {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`/data/${fileName}`)
      .then((res) => res.json())
      .then(setData)
      .catch(console.error);
  }, [fileName]);

  return data; // null until fetched
}
