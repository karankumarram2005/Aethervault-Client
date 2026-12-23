import { axiosWithCreds } from "./axiosInstances";

export const deleteFile = async (id) => {
  const { data } = await axiosWithCreds.delete(`/file/${id}`);
  return data;
};

export const renameFile = async (id, newFilename) => {
  const { data } = await axiosWithCreds.patch(`/file/${id}`, {
    newFilename,
  });
  return data;
};

export const getFileDetails = async (id) => {
  const { data } = await axiosWithCreds.get(`/file/${id}/details`);
  return data;
};

export const getPdfSummary = async (id) => {
  const { data } = await axiosWithCreds.get(`/file/${id}/summary`);
  return data;
};

export const askPdfAssistant = async (id, question) => {
  const { data } = await axiosWithCreds.post(`/file/${id}/ask`, { question });
  return data;
};

export const uploadFileWithProgress = async (
  dirId,
  file,
  filename,
  onUploadProgress
) => {
  const { data } = await axiosWithCreds.post(`/file/${dirId || ""}`, file, {
    headers: {
      "Content-Type": file.type,
      filename,
    },
    onUploadProgress,
  });
  return data;
};
