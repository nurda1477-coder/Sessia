import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Новые отзывы живут только в памяти вкладки: в localStorage и на сервер они не попадают.
const ReviewsContext = createContext(null);

export function ReviewsProvider({ children }) {
  const [added, setAdded] = useState([]);
  const addReview = useCallback((review) => setAdded((current) => [review, ...current]), []);
  const value = useMemo(() => ({ added, addReview }), [added, addReview]);
  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews() {
  const value = useContext(ReviewsContext);
  if (!value) throw new Error('useReviews must be used inside ReviewsProvider.');
  return value;
}
