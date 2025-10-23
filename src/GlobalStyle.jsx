import { createGlobalStyle } from "styled-components";

export default createGlobalStyle`
  *,*::before,*::after { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
                 Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
    background: linear-gradient(to right, #292e49, #536976);
    color: #fff;
  }
`;
