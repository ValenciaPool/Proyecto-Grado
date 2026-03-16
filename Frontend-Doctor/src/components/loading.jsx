import React from 'react';

const spinnerStyle = {
  width: 64,
  height: 64,
  border: '8px solid #f3f3f3',
  borderTop: '8px solid #3939d9',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite'
};

const Loading = ()=>{
  return (
    <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'60vh'}}>
      <div style={spinnerStyle} />
      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

export default Loading;
