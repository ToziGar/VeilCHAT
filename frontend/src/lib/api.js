import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = {
  async register(identity) {
    const { data } = await axios.post(`${API}/identity/register`, {
      veil_id: identity.veil_id,
      handle: identity.handle,
      box_public_key: identity.box_public_key,
      sign_public_key: identity.sign_public_key,
    });
    return data;
  },
  async resolveByHandle(handle) {
    const { data } = await axios.get(`${API}/identity/resolve`, {
      params: { handle },
    });
    return data;
  },
  async resolveById(veil_id) {
    const { data } = await axios.get(`${API}/identity/resolve`, {
      params: { veil_id },
    });
    return data;
  },
  async send(envelope) {
    const { data } = await axios.post(`${API}/messages/send`, envelope);
    return data;
  },
  async inbox(veil_id) {
    const { data } = await axios.get(`${API}/messages/inbox/${veil_id}`);
    return data;
  },
};
