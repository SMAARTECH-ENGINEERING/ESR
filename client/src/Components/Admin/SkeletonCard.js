import React from "react";
import { Box, Card, Skeleton, Stack } from "@mui/material";

// Placeholder shown while the tank cards are loading
function SkeletonCard() {
  return (
    <Card variant="outlined">
      <Skeleton variant="rectangular" height={6} />
      <Box sx={{ p: 2 }}>
        <Skeleton variant="rounded" width={72} height={22} sx={{ mb: 1.5 }} />
        <Skeleton width="66%" />
        <Skeleton width="50%" sx={{ mb: 1.5 }} />
        <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={48} sx={{ flex: 1 }} />
          ))}
        </Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Skeleton width={60} />
          <Skeleton variant="rounded" width={64} height={28} />
        </Stack>
      </Box>
    </Card>
  );
}

export default SkeletonCard;
