export const defaultMapPosition = [9.9312, 76.2673];

// Format a date as YYYY-MM-DD using local date values
export const formatDateKey = (date) =>{
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Get today's date without time
export const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};
