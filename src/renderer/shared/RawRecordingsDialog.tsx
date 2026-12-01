import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { RawRecordingFile } from '@shared/types'
import { api } from './api'
import { Icon } from './icons'
import { IS_MAC_RENDERER } from './platform'
import { formatBytes } from './ui'
import './raw-recordings.css'

const labels: Record<RawRecordingFile['state'], string> = {
  starting: 'Starting',
  recording: 'Recording',
  paused: 'Paused',
  stopped: 'Stopped',
  ready: 'Ready to export',
  failed: 'Failed',
  interrupted: 'Interrupted',
  unknown: 'Session details unavailable'
}

export default function RawRecordingsDialog({
  currentId,
  onClose
}: {
  currentId?: string
  onClose: () => void
}): React.ReactElement {
  const dialog = useRef<HTMLDialogElement>(null)
  const request = useRef(0)
  const [files, setFiles] = useState<RawRecordingFile[] | null>(null)
  const [listError, setListError] = useState(false)
  const [notice, setNotice] = useState('')

  const refresh = useCallback(async () => {
    const run = ++request.current
    try {
      const next = await api.recording.rawFiles()
      if (run === request.current) {
        setFiles(next)
        setListError(false)
      }
    } catch {
      if (run === request.current) {
        setFiles(null)
        setListError(true)
      }
    }
  }, [])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const element = dialog.current
    element?.showModal()
    void refresh()
    window.addEventListener('focus', refresh)
    return () => {
      request.current++
      window.removeEventListener('focus', refresh)
      element?.close()
      previous?.focus()
    }
  }, [refresh])

  const reveal = async (file: RawRecordingFile) => {
    setNotice('')
    try {
      if (await api.recording.revealRawFile(file.id)) return
      setNotice('That raw file is no longer available.')
      void refresh()
    } catch {
      setNotice('Could not reveal the raw file. Refresh the list and try again.')
    }
  }

  return (
    <dialog
      ref={dialog}
      className="raw-recordings-dialog"
      aria-labelledby="raw-recordings-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="row">
        <h2 id="raw-recordings-title">Raw recording files</h2>
        <span className="spacer" />
        <button className="btn ghost icon" aria-label="Close raw recording files" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <p>
        Stop recording before copying an original WebM for backup. Saving an export or discarding
        the session removes the original. A failed export keeps it available.
      </p>
      <p className="small muted">
        Preview copies end in .play.webm. Saved exports appear in Library → Recordings.
      </p>
      {listError ? (
        <p role="alert">Could not list the raw files. Try refreshing.</p>
      ) : files === null ? (
        <p role="status">Loading raw files…</p>
      ) : files.length === 0 ? (
        <p role="status">No raw recording files are present.</p>
      ) : (
        <ul>
          {files.map((file) => (
            <li key={file.id}>
              <div>
                <strong id={`raw-name-${file.id}`}>{file.fileName}</strong>
                <div className="small">
                  {file.id === currentId ? 'This recording · ' : ''}
                  {labels[file.state]} · {formatBytes(file.byteSize)}
                </div>
                <div className="small muted">
                  Modified {new Date(file.modifiedAt).toLocaleString()}
                </div>
              </div>
              <button
                className="btn"
                onClick={() => void reveal(file)}
                aria-describedby={`raw-name-${file.id}`}
              >
                <Icon name="folder" size={14} />{' '}
                {IS_MAC_RENDERER ? 'Show in Finder' : 'Show in folder'}
              </button>
            </li>
          ))}
        </ul>
      )}
      {notice && <p role="status">{notice}</p>}
      <button
        className="btn"
        onClick={() => {
          setNotice('')
          void refresh()
        }}
      >
        <Icon name="refresh" size={14} /> Refresh
      </button>
    </dialog>
  )
}
